<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Media extends Model
{
    use HasFactory;

    protected $guarded = [];

    protected $appends = ['media_group_name'];

    public function getMediaGroupNameAttribute()
    {
        return $this->mediaGroup ? $this->mediaGroup->name : null;
    }

    public function mediaGroup()
    {
        return $this->belongsTo(MediaGroup::class);
    }

    public function desks()
    {
        return $this->belongsToMany(Desk::class, 'media_desks');
    }

    public function journalists()
    {
        return $this->belongsToMany(Journalist::class, 'journalist_media');
    }
}
