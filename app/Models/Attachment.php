<?php

namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Attachment extends Model
{
    protected $fillable = [
        'complaint_id', 'original_name', 'path',
        'mime_type', 'size',
    ];

    protected $appends = ['url'];

    public function getUrlAttribute(): ?string
    {
        if (!$this->path) {
            return null;
        }
        try {
            return Storage::disk('r2')->url($this->path);
        } catch (\Throwable $e) {
            try {
                return Storage::disk('public')->url($this->path);
            } catch (\Throwable $e2) {
                return null;
            }
        }
    }

    public function complaint()
    {
        return $this->belongsTo(Complaint::class);
    }
}
