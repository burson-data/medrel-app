<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Client;
use App\Models\Media;
use App\Models\Journalist;
use App\Models\Event;

class DashboardController extends Controller
{
    public function stats()
    {
        $media = Media::with('journalists.coverage')->get();
        $media_coverage = $media->map(function ($m) {
            $coverage_count = 0;
            if ($m->journalists) {
                $coverage_count = $m->journalists->reduce(function ($carry, $j) {
                    return $carry + ($j->coverage ? $j->coverage->count() : 0);
                }, 0);
            }
            return [
                'name' => $m->name,
                'coverage_count' => $coverage_count,
            ];
        })->sortByDesc('coverage_count')->take(10)->values();

        $stats = [
            'total_events' => Event::count(),
            'total_journalists' => Journalist::count(),
            'total_media' => Media::count(),
            'media_coverage' => $media_coverage,
        ];

        return response()->json($stats);
    }
}
