<?php

use App\Controllers\AuthController;
use App\Controllers\CompanyController;
use App\Controllers\DocumentController;
use App\Controllers\JobOfferController;
use App\Controllers\PortalController;
use App\Controllers\ReminderController;
use App\Controllers\StatsController;

$router->post('/api/auth/register', [AuthController::class, 'register']);
$router->post('/api/auth/login', [AuthController::class, 'login']);
$router->get('/api/me', [AuthController::class, 'me'], true);

$router->get('/api/stats', [StatsController::class, 'index'], true);

$router->get('/api/companies', [CompanyController::class, 'index'], true);
$router->post('/api/companies', [CompanyController::class, 'store'], true);
$router->put('/api/companies/{id}', [CompanyController::class, 'update'], true);

$router->get('/api/job-offers', [JobOfferController::class, 'index'], true);
$router->post('/api/job-offers', [JobOfferController::class, 'store'], true);
$router->get('/api/job-offers/{id}', [JobOfferController::class, 'show'], true);
$router->put('/api/job-offers/{id}', [JobOfferController::class, 'update'], true);
$router->post('/api/job-offers/{id}/check-link', [JobOfferController::class, 'checkLink'], true);
$router->delete('/api/job-offers/{id}', [JobOfferController::class, 'destroy'], true);

$router->get('/api/reminders', [ReminderController::class, 'index'], true);
$router->post('/api/reminders', [ReminderController::class, 'store'], true);
$router->patch('/api/reminders/{id}/complete', [ReminderController::class, 'complete'], true);

$router->get('/api/portals', [PortalController::class, 'index'], true);
$router->post('/api/portals', [PortalController::class, 'store'], true);
$router->put('/api/portals/{id}', [PortalController::class, 'update'], true);
$router->delete('/api/portals/{id}', [PortalController::class, 'destroy'], true);

$router->get('/api/documents', [DocumentController::class, 'index'], true);
$router->get('/api/documents/categories', [DocumentController::class, 'categories'], true);
$router->get('/api/documents/download-category/{category}', [DocumentController::class, 'downloadCategory'], true);
$router->get('/api/job-offers/{id}/documents', [DocumentController::class, 'index'], true);
$router->post('/api/job-offers/{id}/documents', [DocumentController::class, 'store'], true);
$router->post('/api/user-files', [DocumentController::class, 'storeUserFile'], true);
$router->get('/api/documents/{id}/download', [DocumentController::class, 'download'], true);
$router->delete('/api/documents/{id}', [DocumentController::class, 'destroy'], true);

