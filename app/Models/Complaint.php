<?php

namespace App\Models;

use App\Support\CategoryMetadata;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;

class Complaint extends Model
{
    protected $fillable = [
        'ticket_code', 'user_id', 'title', 'description',
        'location_building', 'location_room', 'category_id',
        'priority', 'status', 'ai_category_code', 'ai_priority',
        'ai_confidence', 'ai_explanation', 'ai_metadata',
        'analyzed_at', 'assigned_to', 'assigned_at',
        'resolved_at', 'rejection_reason',
    ];

    protected $casts = [
        'ai_metadata' => 'array',
        'analyzed_at' => 'datetime',
        'assigned_at' => 'datetime',
        'resolved_at' => 'datetime',
    ];

    protected $appends = [
        'category_display',
        'priority_display',
    ];

    // ============================================================
    // Route Model Binding (Kanonik: ticket_code, Fallback: numeric id)
    // ============================================================

    public function getRouteKeyName(): string
    {
        return 'ticket_code';
    }

    public function resolveRouteBinding($value, $field = null): ?self
    {
        if ($field !== null) {
            return $this->where($field, $value)->first();
        }

        return $this->where('ticket_code', $value)->first()
            ?? (ctype_digit((string) $value) ? $this->where('id', (int) $value)->first() : null);
    }

    // ============================================================
    // Accessors
    // Tidak dipasang di $appends agar tidak otomatis di-serialize
    // pada setiap query. Panggil secara eksplisit jika dibutuhkan.
    // ============================================================

    public function getCategoryDisplayAttribute(): ?string
    {
        if ($this->relationLoaded('category') && $this->category?->name) {
            return $this->category->name;
        }

        if ($this->category_id && ! $this->relationLoaded('category')) {
            return $this->category?->name ?? CategoryMetadata::label($this->ai_category_code);
        }

        return CategoryMetadata::label($this->ai_category_code);
    }

    public function getPriorityDisplayAttribute(): ?string
    {
        return $this->priority ?? $this->ai_priority;
    }

    // ============================================================
    // Query Scopes
    // ============================================================

    public function scopeActive(Builder $query): Builder
    {
        return $query->whereIn('status', ['baru', 'diverifikasi', 'dalam-proses']);
    }

    public function scopeResolved(Builder $query): Builder
    {
        return $query->where('status', 'selesai');
    }

    public function scopeForUser(Builder $query, int $userId): Builder
    {
        return $query->where('user_id', $userId);
    }

    // ============================================================
    // Static Helpers
    // ============================================================

    public static function findByTicketCode(string $ticketCode): ?self
    {
        return self::where('ticket_code', $ticketCode)->first();
    }

    // ============================================================
    // Relationships
    // ============================================================

    public function user(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function category(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function attachments(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(Attachment::class);
    }

    public function statusLogs(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(StatusLog::class);
    }

    public function responses(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(Response::class);
    }

    public function assignee(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }
}

