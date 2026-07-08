<?php

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Models\Document;

final class DocumentController
{
    private const ALLOWED = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png', 'gif'];
    private const MAX_SIZE = 10 * 1024 * 1024;
    private const UPLOAD_DIR = '/app/uploads';

    public function index(Request $request): void
    {
        $doc = new Document();
        if (isset($request->params['id'])) {
            $data = $doc->forApplication(
                (int) $request->params['id'],
                (int) $request->user['id'],
            );
        } else {
            $category = $request->query['category'] ?? null;
            $data = $doc->allForUser((int) $request->user['id'], $category);
        }
        Response::json(['data' => $data]);
    }

    public function categories(Request $request): void
    {
        $data = (new Document())->categories((int) $request->user['id']);
        Response::json(['data' => $data]);
    }

    public function store(Request $request): void
    {
        $applicationId = (int) $request->params['id'];
        $userId = (int) $request->user['id'];
        $upload = $_FILES['file'] ?? null;

        if (!$upload || $upload['error'] !== UPLOAD_ERR_OK) {
            Response::json(['message' => 'No file uploaded or upload error'], 400);
        }

        $this->validateFile($upload);
        [$customName, $storageName, $relativePath, $destPath] = $this->prepareFile($upload, $userId, $applicationId);
        $category = $_POST['category'] ?? 'Otros';

        $doc = (new Document())->create(
            $applicationId,
            $userId,
            $customName,
            $relativePath . '/' . $storageName,
            $upload['type'],
            $category,
        );

        if (!$doc) {
            @unlink($destPath);
            Response::json(['message' => 'Application not found'], 404);
        }

        Response::json(['data' => $doc], 201);
    }

    public function storeUserFile(Request $request): void
    {
        $userId = (int) $request->user['id'];
        $upload = $_FILES['file'] ?? null;

        if (!$upload || $upload['error'] !== UPLOAD_ERR_OK) {
            Response::json(['message' => 'No file uploaded or upload error'], 400);
        }

        $this->validateFile($upload);
        [$customName, $storageName, $relativePath, $destPath] = $this->prepareFile($upload, $userId, 'personal');
        $category = $_POST['category'] ?? 'Otros';

        $doc = (new Document())->createPersonal(
            $userId,
            $customName,
            $relativePath . '/' . $storageName,
            $upload['type'],
            $category,
        );

        Response::json(['data' => $doc], 201);
    }

    public function download(Request $request): void
    {
        $doc = (new Document())->findOwned(
            (int) $request->params['id'],
            (int) $request->user['id'],
        );

        if (!$doc) {
            Response::json(['message' => 'Not found'], 404);
        }

        $fullPath = self::UPLOAD_DIR . '/' . $doc['path'];
        if (!file_exists($fullPath)) {
            Response::json(['message' => 'File not found on disk'], 404);
        }

        $mime = $doc['type'] ?: 'application/octet-stream';
        header('Content-Type: ' . $mime);
        header('Content-Disposition: inline; filename="' . addslashes($doc['filename']) . '"');
        header('Content-Length: ' . filesize($fullPath));
        readfile($fullPath);
        exit;
    }

    public function downloadCategory(Request $request): void
    {
        $userId = (int) $request->user['id'];
        $category = $request->params['category'] ?? '';

        if ($category === '') {
            Response::json(['message' => 'Category required'], 400);
        }

        $docs = (new Document())->byCategory($userId, $category);

        if (empty($docs)) {
            Response::json(['message' => 'No files in this category'], 404);
        }

        $tmpDir = sys_get_temp_dir() . '/' . bin2hex(random_bytes(8));
        mkdir($tmpDir, 0755, true);

        foreach ($docs as $doc) {
            $src = self::UPLOAD_DIR . '/' . $doc['path'];
            $dest = $tmpDir . '/' . $doc['filename'];
            if (file_exists($src)) {
                $dest = $tmpDir . '/' . $doc['filename'];
                $counter = 1;
                while (file_exists($dest)) {
                    $info = pathinfo($doc['filename']);
                    $dest = $tmpDir . '/' . $info['filename'] . '_' . $counter . '.' . ($info['extension'] ?? '');
                    $counter++;
                }
                copy($src, $dest);
            }
        }

        $zipPath = sys_get_temp_dir() . '/' . bin2hex(random_bytes(8)) . '.zip';
        $zip = new \ZipArchive();
        $zip->open($zipPath, \ZipArchive::CREATE);

        $files = new \FilesystemIterator($tmpDir, \FilesystemIterator::SKIP_DOTS);
        foreach ($files as $file) {
            $zip->addFile($file->getPathname(), $file->getFilename());
        }
        $zip->close();

        array_map('unlink', iterator_to_array(new \FilesystemIterator($tmpDir, \FilesystemIterator::SKIP_DOTS)));
        rmdir($tmpDir);

        header('Content-Type: application/zip');
        header('Content-Disposition: attachment; filename="' . addslashes($category) . '.zip"');
        header('Content-Length: ' . filesize($zipPath));
        readfile($zipPath);
        unlink($zipPath);
        exit;
    }

    public function destroy(Request $request): void
    {
        $doc = (new Document())->delete(
            (int) $request->params['id'],
            (int) $request->user['id'],
        );

        if (!$doc) {
            Response::json(['message' => 'Not found'], 404);
        }

        $fullPath = self::UPLOAD_DIR . '/' . $doc['path'];
        if (file_exists($fullPath)) {
            @unlink($fullPath);
        }

        Response::json(['message' => 'Deleted']);
    }

    private function validateFile(array $upload): void
    {
        $ext = strtolower(pathinfo($upload['name'], PATHINFO_EXTENSION));
        if (!in_array($ext, self::ALLOWED, true)) {
            Response::json(['message' => 'File type not allowed. Allowed: ' . implode(', ', self::ALLOWED)], 422);
        }

        if ($upload['size'] > self::MAX_SIZE) {
            Response::json(['message' => 'File exceeds 10 MB limit'], 422);
        }
    }

    private function prepareFile(array $upload, int $userId, int|string $subpath): array
    {
        $customName = $_POST['name'] ?? $upload['name'];
        if (trim($customName) === '') {
            $customName = $upload['name'];
        }
        $customName = basename($customName);

        $ext = strtolower(pathinfo($upload['name'], PATHINFO_EXTENSION));
        $uuid = bin2hex(random_bytes(16));
        $storageName = $uuid . '.' . $ext;
        $relativePath = $userId . '/' . $subpath;
        $dir = self::UPLOAD_DIR . '/' . $relativePath;

        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $destPath = $dir . '/' . $storageName;
        if (!move_uploaded_file($upload['tmp_name'], $destPath)) {
            Response::json(['message' => 'Failed to save file'], 500);
        }

        return [$customName, $storageName, $relativePath, $destPath];
    }
}
