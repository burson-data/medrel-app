<?php

namespace App\Exports;

use App\Models\EventCoverage;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;

class CoverageExport implements FromCollection, WithHeadings
{
    protected $eventId;

    public function __construct($eventId)
    {
        $this->eventId = $eventId;
    }

    public function collection()
    {
        return EventCoverage::with('journalist.media.mediaGroup')
            ->where('event_id', $this->eventId)
            ->get()
            ->map(function ($coverage, $index) {
                return [
                    'No' => $index + 1,
                    'Nama Jurnalis' => $coverage->journalist->name,
                    'Nama Media' => $coverage->journalist->media->first()->name ?? '',
                    'Nama Media Group' => $coverage->journalist->media->first()->mediaGroup->name ?? '',
                    'Judul' => $coverage->title,
                    'Link' => $coverage->url,
                    'Link Dokumen' => $coverage->file_path ? asset('storage/' . $coverage->file_path) : '',
                ];
            });
    }

    public function headings(): array
    {
        return [
            'No',
            'Nama Jurnalis',
            'Nama Media',
            'Nama Media Group',
            'Judul',
            'Link',
            'Link Dokumen',
        ];
    }
}
