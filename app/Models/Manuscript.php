<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Manuscript extends Model
{
    //
    protected $fillable = [
        'title',
        'description',
        'beginning',
        'ending',
        'note',
        'status',
        'image',
        'subject',
        'collection',
        'script',
    ];
}
