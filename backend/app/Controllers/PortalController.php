<?php

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Core\Validator;
use App\Models\Portal;

final class PortalController
{
    public function index(Request $request): void
    {
        $data = (new Portal())->allForUser((int) $request->user['id']);
        Response::json(['data' => $data]);
    }

    public function store(Request $request): void
    {
        Validator::required($request->body, ['name', 'url']);
        $portal = (new Portal())->create((int) $request->user['id'], $request->body);
        Response::json(['data' => $portal], 201);
    }

    public function update(Request $request): void
    {
        Validator::required($request->body, ['name', 'url']);
        $portal = (new Portal())->update(
            (int) $request->params['id'],
            (int) $request->user['id'],
            $request->body,
        );

        if (!$portal) {
            Response::json(['message' => 'Not found'], 404);
        }

        Response::json(['data' => $portal]);
    }

    public function destroy(Request $request): void
    {
        $deleted = (new Portal())->delete((int) $request->params['id'], (int) $request->user['id']);
        $deleted ? Response::json(['message' => 'Deleted']) : Response::json(['message' => 'Not found'], 404);
    }
}
