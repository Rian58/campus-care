<?php

namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class StatusLog extends Model
{
    protected $fillable = [
        'complaint_id', 'from_status', 'to_status',
        'changed_by', 'note',
    ];

    public function complaint()
    {
        return $this->belongsTo(Complaint::class);
    }
    
    public function changer()
    {
        return $this->belongsTo(User::class, 'changed_by');
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'changed_by');
    }
}
