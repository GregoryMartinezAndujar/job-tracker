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
}

