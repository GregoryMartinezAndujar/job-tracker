<?php

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Core\Validator;
use App\Models\Company;
use App\Models\JobOffer;

final class JobOfferController
{
    public function index(Request $request): void
    {
        Response::json(['data' => (new JobOffer())->allForUser((int) $request->user['id'], $request->query)]);
    }

    public function show(Request $request): void
    {
        $offer = (new JobOffer())->findForUser((int) $request->user['id'], (int) $request->params['id']);
        $offer ? Response::json(['data' => $offer]) : Response::json(['message' => 'Not found'], 404);
    }

    public function store(Request $request): void
    {
        Validator::required($request->body, ['company', 'position', 'applied_at']);
        $userId = (int) $request->user['id'];
        $companyId = (new Company())->findOrCreate($userId, $request->input('company'));
        Response::json(['data' => (new JobOffer())->create($userId, $companyId, $request->body)], 201);
    }

    public function update(Request $request): void
    {
        Validator::required($request->body, ['company', 'position', 'applied_at']);
        $userId = (int) $request->user['id'];
        $companyId = (new Company())->findOrCreate($userId, $request->input('company'));
        $offer = (new JobOffer())->update($userId, (int) $request->params['id'], $companyId, $request->body);
        $offer ? Response::json(['data' => $offer]) : Response::json(['message' => 'Not found'], 404);
    }

    public function destroy(Request $request): void
    {
        $deleted = (new JobOffer())->delete((int) $request->user['id'], (int) $request->params['id']);
        $deleted ? Response::json(['message' => 'Deleted']) : Response::json(['message' => 'Not found'], 404);
    }
}

