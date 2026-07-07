<?php

namespace App\Core;

final class Validator
{
    public static function required(array $data, array $fields): void
    {
        $missing = [];
        foreach ($fields as $field) {
            if (!isset($data[$field]) || trim((string) $data[$field]) === '') {
                $missing[$field] = 'Required field';
            }
        }

        if ($missing !== []) {
            Response::json(['message' => 'Validation failed', 'errors' => $missing], 422);
        }
    }
}

