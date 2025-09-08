<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        Schema::create('event_journalists', function (Blueprint $table) {
            $table->foreignId('event_id')->constrained('events')->onDelete('cascade');
            $table->foreignId('journalist_id')->constrained('journalists')->onDelete('cascade');
            $table->string('status')->default('Invited');
            $table->primary(['event_id', 'journalist_id']);
        });
    }
    public function down(): void {
        Schema::dropIfExists('event_journalists');
    }
};
