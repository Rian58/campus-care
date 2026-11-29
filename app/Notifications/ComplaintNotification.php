<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class ComplaintNotification extends Notification
{
    use Queueable;

    public string $title;
    public string $message;
    public string $type;
    public ?int $complaintId;
    public ?string $ticketCode;
    public ?string $actionUrl;

    /**
     * Create a new notification instance.
     */
    public function __construct(
        string $title,
        string $message,
        string $type = 'info',
        ?int $complaintId = null,
        ?string $ticketCode = null,
        ?string $actionUrl = null
    ) {
        $this->title = $title;
        $this->message = $message;
        $this->type = $type;
        $this->complaintId = $complaintId;
        $this->ticketCode = $ticketCode;
        $this->actionUrl = $actionUrl;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        $channels = ['database'];

        if (!empty($notifiable->email_notifications) && !empty($notifiable->email)) {
            $channels[] = 'mail';
        }

        return $channels;
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): \Illuminate\Notifications\Messages\MailMessage
    {
        return (new \Illuminate\Notifications\Messages\MailMessage)
            ->subject("[CampusCare AI] {$this->title}")
            ->greeting("Halo, {$notifiable->name}")
            ->line($this->message)
            ->when($this->ticketCode, fn ($mail) => $mail->line("Nomor Tiket: {$this->ticketCode}"))
            ->action('Lihat Detail Pengaduan', $this->actionUrl ?: url('/dashboard'))
            ->line('Terima kasih telah berkontribusi menjaga fasilitas kampus Universitas Pancasakti Tegal.');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title'        => $this->title,
            'message'      => $this->message,
            'type'         => $this->type,
            'complaint_id' => $this->complaintId,
            'ticket_code'  => $this->ticketCode,
            'action_url'   => $this->actionUrl,
            'timestamp'    => now()->toIso8601String(),
        ];
    }
}
