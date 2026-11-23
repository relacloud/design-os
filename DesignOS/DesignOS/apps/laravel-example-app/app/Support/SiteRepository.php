<?php

declare(strict_types=1);

namespace App\Support;

use JsonException;
use RuntimeException;

final class SiteRepository
{
    /** @return array{name: string, theme: array<string, mixed>, pages: list<array<string, mixed>>} */
    public function load(): array
    {
        $path = (string) config('designos.site_path');
        if (!is_file($path) || !is_readable($path)) {
            throw new RuntimeException("DesignOS site bundle is missing or unreadable: {$path}");
        }

        try {
            $site = json_decode((string) file_get_contents($path), true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException $exception) {
            throw new RuntimeException('The DesignOS site bundle is not valid JSON.', previous: $exception);
        }

        if (!is_array($site) || !is_string($site['name'] ?? null) || !is_array($site['pages'] ?? null)) {
            throw new RuntimeException('The DesignOS site bundle must include a name and pages array.');
        }

        foreach ($site['pages'] as $page) {
            if (!is_array($page) || !is_string($page['path'] ?? null) || !is_array($page['document'] ?? null)) {
                throw new RuntimeException('Every DesignOS site page must have a path and PageDocument.');
            }
        }

        return $site;
    }
}
