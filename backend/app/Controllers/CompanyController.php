<?php

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Core\Validator;
use App\Models\Company;

final class CompanyController
{
    public function index(Request $request): void
    {
        Response::json(['data' => (new Company())->allForUser((int) $request->user['id'])]);
    }

    public function store(Request $request): void
    {
        Validator::required($request->body, ['name']);
        Response::json(['data' => (new Company())->create((int) $request->user['id'], $request->body)], 201);
    }

    public function update(Request $request): void
    {
        $companyId = (int) $request->params['id'];
        $userId = (int) $request->user['id'];

        $company = (new Company())->update($companyId, $userId, $request->body);

        if (!$company) {
            Response::json(['message' => 'Not found'], 404);
        }

        Response::json(['data' => $company]);
    }
}
