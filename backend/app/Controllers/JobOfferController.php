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

    public function checkLink(Request $request): void
    {
        $offerId = (int) $request->params['id'];
        $userId = (int) $request->user['id'];

        $offer = (new JobOffer())->findForUser($userId, $offerId);
        if (!$offer) {
            Response::json(['message' => 'Not found'], 404);
        }

        if (empty($offer['offer_url'])) {
            Response::json(['message' => 'No link to check'], 400);
        }

        $ch = curl_init();
        curl_setopt_array($ch, [
            CURLOPT_URL => $offer['offer_url'],
            CURLOPT_NOBODY => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_TIMEOUT => 10,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_USERAGENT => 'Mozilla/5.0 (compatible; LinkChecker/1.0)',
        ]);
        curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $error = curl_error($ch);
        curl_close($ch);

        $linkActive = ($error === '' && $httpCode >= 200 && $httpCode < 400) ? 1 : 0;

        (new JobOffer())->updateLinkCheck($offerId, $userId, $linkActive);

        Response::json([
            'link_active' => (bool) $linkActive,
            'http_code' => $httpCode,
            'error' => $error ?: null,
            'link_checked_at' => date('Y-m-d H:i:s'),
        ]);
    }

    public function destroy(Request $request): void
    {
        $deleted = (new JobOffer())->delete((int) $request->user['id'], (int) $request->params['id']);
        $deleted ? Response::json(['message' => 'Deleted']) : Response::json(['message' => 'Not found'], 404);
    }
}
