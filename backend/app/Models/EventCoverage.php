<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EventCoverage extends Model
{
    use HasFactory;

    protected $table = 'event_coverage';

    protected $fillable = [
        'event_id',
        'journalist_id',
        'title',
        'url',
        'file_path',
    ];

    public function journalist()
    {
        return $this->belongsTo(Journalist::class);
    }
}
