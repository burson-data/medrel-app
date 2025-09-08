<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Media extends Model
{
    use HasFactory;

    protected $guarded = [];

    public function mediaGroup()
    {
        return $this->belongsTo(MediaGroup::class);
    }

    public function desks()
    {
        return $this->belongsToMany(Desk::class, 'media_desks');
    }
}
