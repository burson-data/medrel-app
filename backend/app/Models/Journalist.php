<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Journalist extends Model
{
    use HasFactory;

    protected $guarded = [];

    public function media()
    {
        return $this->belongsToMany(Media::class, 'journalist_media');
    }

    public function desks()
    {
        return $this->belongsToMany(Desk::class, 'journalist_desks');
    }

    public function coverage()
    {
        return $this->hasMany(EventCoverage::class);
    }
}
