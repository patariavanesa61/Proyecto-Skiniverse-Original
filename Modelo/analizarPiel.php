<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

$input = json_decode(file_get_contents('php://input'), true);
$imagenBase64 = $input['imagenBase64'] ?? '';
$cuestionario = $input['cuestionario'] ?? [];

if (empty($imagenBase64)) {
    http_response_code(400);
    echo json_encode(['error' => 'No se recibió la captura del rostro.']);
    exit;
}

// Datos base del formulario (solo contexto, NO deciden el tipo de piel)
$genero = $cuestionario['genero'] ?? 'Mujer';
$edad   = $cuestionario['edad'] ?? '19-24';

// =========================================================================
// OPCIÓN 1: VISIÓN ARTIFICIAL CON GOOGLE GEMINI (Si pegas tu API Key)
// =========================================================================
$apiKey = 'TU_API_KEY_AQUI';

$base64Data = preg_replace('/^data:image\/\w+;base64,/', '', $imagenBase64);

if ($apiKey !== 'TU_API_KEY_AQUI' && !empty(trim($apiKey))) {
    $prompt = "Eres un dermatólogo experto. Diagnostica el tipo de piel basándote ÚNICAMENTE en lo que observas visualmente en el rostro de esta foto (brillo sebáceo en frente/nariz, resequedad/opacidad en mejillas, poros y uniformidad).
    Ignora cualquier sesgo y guíate 100% por la imagen. Usa el perfil ({$genero}, {$edad}) únicamente para redactar la recomendación en un tono adecuado.

    Responde ÚNICAMENTE con un JSON válido:
    {
      \"tipoPiel\": \"Elige uno según la imagen: Piel Normal, Piel Seca, Piel Grasa o Piel Mixta\",
      \"hidratacion\": (entero 35-95 según la luminosidad/hidratación real en la foto),
      \"controlGrasa\": (entero 35-95 según el nivel de brillo/sebo real en la foto),
      \"observacion\": \"Descripción objetiva de 2 líneas sobre lo detectado en el escaneo facial.\",
      \"productosRecomendados\": [
        { \"nombre\": \"Nombre\", \"paso\": \"Paso 1 • Acción\", \"precio\": \"$18.000\" },
        { \"nombre\": \"Nombre\", \"paso\": \"Paso 2 • Acción\", \"precio\": \"$25.000\" }
      ]
    }
    Usa solo productos de Skiniverse: 'Limpiador Gel Botánico ($18.000)', 'Sérum Ácido Hialurónico ($25.000)' y 'Protector Solar FPS 50+ ($22.000)'.";

    $data = [
        "contents" => [
            [
                "parts" => [
                    ["text" => $prompt],
                    ["inline_data" => ["mime_type" => "image/jpeg", "data" => $base64Data]]
                ]
            ]
        ],
        "generationConfig" => ["responseMimeType" => "application/json"]
    ];

    $ch = curl_init("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" . trim($apiKey));
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);

    $response = curl_exec($ch);
    curl_close($ch);

    if ($response !== false) {
        $result = json_decode($response, true);
        $textoIA = $result['candidates'][0]['content']['parts'][0]['text'] ?? '';
        $jsonValidado = json_decode(trim($textoIA), true);

        if (json_last_error() === JSON_ERROR_NONE && isset($jsonValidado['tipoPiel'])) {
            echo json_encode($jsonValidado, JSON_UNESCAPED_UNICODE);
            exit;
        }
    }
}

// =========================================================================
// OPCIÓN 2: MOTOR DE VISIÓN ÓPTICA POR PÍXELES (100% basado en el escaneo)
// Analiza brillo especular relativo, saturación y micro-contraste de piel
// =========================================================================
$img = @imagecreatefromstring(base64_decode($base64Data));
if (!$img) {
    http_response_code(500);
    echo json_encode(['error' => 'No se pudo leer la captura facial.']);
    exit;
}

$ancho = imagesx($img);
$alto  = imagesy($img);

function analizarBiometriaZona($img, $x1, $y1, $x2, $y2) {
    $luminancias = [];
    $sumaSat = 0;
    $variacionTextura = 0;
    $anteriorLum = null;

    for ($y = $y1; $y < $y2; $y += 2) {
        for ($x = $x1; $x < $x2; $x += 2) {
            $rgb = imagecolorat($img, $x, $y);
            $r = ($rgb >> 16) & 0xFF;
            $g = ($rgb >> 8) & 0xFF;
            $b = $rgb & 0xFF;

            $lum = (0.299 * $r + 0.587 * $g + 0.114 * $b);
            $luminancias[] = $lum;

            $maxC = max($r, $g, $b);
            $minC = min($r, $g, $b);
            $sat = ($maxC > 0) ? (($maxC - $minC) / $maxC) : 0;
            $sumaSat += $sat;

            if ($anteriorLum !== null) {
                $variacionTextura += abs($lum - $anteriorLum);
            }
            $anteriorLum = $lum;
        }
    }

    $n = count($luminancias);
    if ($n === 0) return ['media' => 120, 'p95' => 120, 'especular' => 0, 'textura' => 0, 'saturacion' => 0];

    sort($luminancias);
    $media = array_sum($luminancias) / $n;
    // Percentil 95 captura los puntos de brillo real sin dejarse engañar por 1 píxel aislado
    $p95 = $luminancias[intval($n * 0.95)];

    return [
        'media'      => $media,
        'p95'        => $p95,
        'especular'  => $p95 - $media, // Salto de brillo respecto al tono base de la piel
        'textura'    => $variacionTextura / $n,
        'saturacion' => ($sumaSat / $n) * 100
    ];
}

// Regiones faciales con el nuevo encuadre (frente incluida en el 22% superior)
$frente     = analizarBiometriaZona($img, intval($ancho * 0.30), intval($alto * 0.08), intval($ancho * 0.70), intval($alto * 0.24));
$nariz      = analizarBiometriaZona($img, intval($ancho * 0.42), intval($alto * 0.44), intval($ancho * 0.58), intval($alto * 0.64));
$mejillaIzq = analizarBiometriaZona($img, intval($ancho * 0.18), intval($alto * 0.52), intval($ancho * 0.35), intval($alto * 0.72));
$mejillaDer = analizarBiometriaZona($img, intval($ancho * 0.65), intval($alto * 0.52), intval($ancho * 0.82), intval($alto * 0.72));

imagedestroy($img);

$especularZonaT    = ($frente['especular'] + $nariz['especular']) / 2;
$especularMejillas = ($mejillaIzq['especular'] + $mejillaDer['especular']) / 2;
$texturaPromedio   = ($mejillaIzq['textura'] + $mejillaDer['textura'] + $nariz['textura']) / 3;
$mediaMejillas     = ($mejillaIzq['media'] + $mejillaDer['media']) / 2;
$diferenciaZonas   = $especularZonaT - $especularMejillas;

// Clasificación 100% guiada por la lectura óptica del rostro
if ($especularZonaT > 24 && $especularMejillas > 19) {
    $tipoPiel = "Piel Grasa";
    $hidratacion = min(84, max(64, intval($mediaMejillas * 0.48)));
    $controlGrasa = max(38, min(58, intval(85 - $especularZonaT)));
    $observacion = ($genero === 'Hombre')
        ? "El escaneo detectó reflejo sebáceo alto en frente, nariz y mejillas. Te recomendamos una rutina rápida de control de brillo y poros sin sensación pesada."
        : "El escaneo óptico detectó actividad sebácea elevada tanto en Zona T como en mejillas. Se recomienda limpieza purificante y acabado mate.";
    $productos = [
        ["nombre" => "Limpiador Gel Botánico", "paso" => "Paso 1 • Limpieza purificante y control de brillo", "precio" => "$18.000"],
        ["nombre" => "Protector Solar FPS 50+", "paso" => "Paso 2 • Acabado mate toque seco", "precio" => "$22.000"]
    ];
} elseif ($diferenciaZonas > 6.5 || ($especularZonaT > 21 && $especularMejillas <= 19)) {
    $tipoPiel = "Piel Mixta";
    $hidratacion = min(78, max(58, intval($mediaMejillas * 0.46)));
    $controlGrasa = max(58, min(75, intval(88 - $especularZonaT * 0.8)));
    $observacion = ($genero === 'Hombre')
        ? "El escaneo muestra brillo localizado en frente y nariz, mientras tus mejillas están equilibradas. Ideal limpiar la zona brillante e hidratar ligero."
        : "El escaneo facial confirma contraste entre una Zona T con brillo lipídico y mejillas equilibradas. Necesitas regulación e hidratación ligera.";
    $productos = [
        ["nombre" => "Limpiador Gel Botánico", "paso" => "Paso 1 • Limpieza equilibrante Zona T", "precio" => "$18.000"],
        ["nombre" => "Sérum Ácido Hialurónico", "paso" => "Paso 2 • Hidratación ligera sin grasa", "precio" => "$25.000"],
        ["nombre" => "Protector Solar FPS 50+", "paso" => "Paso 3 • Protección diaria invisible", "precio" => "$22.000"]
    ];
} elseif ($especularZonaT < 13 && ($texturaPromedio > 5.2 || $mediaMejillas < 112)) {
    $tipoPiel = "Piel Seca";
    $hidratacion = max(38, min(54, intval($mediaMejillas * 0.45)));
    $controlGrasa = 87;
    $observacion = ($genero === 'Hombre')
        ? "La lectura óptica muestra baja lubricación natural y textura opaca. Esta rutina calma la tirantez (incluso tras afeitar) sin dejar la cara grasosa."
        : "El escaneo detectó baja presencia de lípidos superficiales y textura opaca en mejillas. Tu piel requiere hidratación profunda 24 horas.";
    $productos = [
        ["nombre" => "Sérum Ácido Hialurónico", "paso" => "Paso 1 • Hidratación profunda y alivio", "precio" => "$25.000"],
        ["nombre" => "Limpiador Gel Botánico", "paso" => "Paso 2 • Limpieza suave sin resecar", "precio" => "$18.000"],
        ["nombre" => "Protector Solar FPS 50+", "paso" => "Paso 3 • Protección de barrera", "precio" => "$22.000"]
    ];
} else {
    $tipoPiel = "Piel Normal";
    $hidratacion = min(92, max(76, intval($mediaMejillas * 0.54)));
    $controlGrasa = 84;
    $observacion = ($genero === 'Hombre')
        ? "El escaneo confirma una piel equilibrada, limpia y con buen nivel de hidratación. Mantén esta rutina básica de 2 minutos al día."
        : "El escaneo biométrico muestra un equilibrio óptimo entre hidratación en mejillas y lípidos naturales en Zona T.";
    $productos = [
        ["nombre" => "Limpiador Gel Botánico", "paso" => "Paso 1 • Limpieza diaria suave", "precio" => "$18.000"],
        ["nombre" => "Sérum Ácido Hialurónico", "paso" => "Paso 2 • Luminosidad diaria", "precio" => "$25.000"],
        ["nombre" => "Protector Solar FPS 50+", "paso" => "Paso 3 • Escudo solar UVA/UVB", "precio" => "$22.000"]
    ];
}

echo json_encode([
    "tipoPiel" => $tipoPiel,
    "hidratacion" => $hidratacion,
    "controlGrasa" => $controlGrasa,
    "observacion" => $observacion,
    "productosRecomendados" => $productos
], JSON_UNESCAPED_UNICODE);