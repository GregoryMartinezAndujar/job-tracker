<?php

use App\Controllers\AuthController;
use App\Controllers\CompanyController;
use App\Controllers\JobOfferController;
use App\Controllers\ReminderController;
use App\Controllers\StatsController;

$router->post('/api/auth/register', [AuthController::class, 'register']);
$router->post('/api/auth/login', [AuthController::class, 'login']);
$router->get('/api/me', [AuthController::class, 'me'], true);

$router->get('/api/stats', [StatsController::class, 'index'], true);

$router->get('/api/companies', [CompanyController::class, 'index'], true);
$router->post('/api/companies', [CompanyController::class, 'store'], true);

$router->get('/api/job-offers', [JobOfferController::class, 'index'], true);
$router->post('/api/job-offers', [JobOfferController::class, 'store'], true);
$router->get('/api/job-offers/{id}', [JobOfferController::class, 'show'], true);
$router->put('/api/job-offers/{id}', [JobOfferController::class, 'update'], true);
$router->delete('/api/job-offers/{id}', [JobOfferController::class, 'destroy'], true);

$router->get('/api/reminders', [ReminderController::class, 'index'], true);
$router->post('/api/reminders', [ReminderController::class, 'store'], true);
$router->patch('/api/reminders/{id}/complete', [ReminderController::class, 'complete'], true);

