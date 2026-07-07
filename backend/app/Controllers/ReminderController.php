<?php

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Core\Validator;
use App\Models\Reminder;

final class ReminderController
{
    public function index(Request $request): void
    {
        Response::json(['data' => (new Reminder())->dueForUser((int) $request->user['id'])]);
    }

    public function store(Request $request): void
    {
        Validator::required($request->body, ['application_id', 'title', 'remind_at']);
        $reminder = (new Reminder())->create((int) $request->user['id'], $request->body);
        $reminder ? Response::json(['data' => $reminder], 201) : Response::json(['message' => 'Application not found'], 404);
    }

    public function complete(Request $request): void
    {
        $done = (new Reminder())->complete((int) $request->user['id'], (int) $request->params['id']);
        $done ? Response::json(['message' => 'Completed']) : Response::json(['message' => 'Not found'], 404);
    }
}

