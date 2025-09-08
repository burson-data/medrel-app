<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    use HasFactory;

    protected $guarded = [];

    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    public function journalists()
    {
        return $this->belongsToMany(Journalist::class, 'event_journalists')->withPivot('status');
    }

    public function coverage()
    {
        return $this->hasMany(EventCoverage::class);
    }
}
