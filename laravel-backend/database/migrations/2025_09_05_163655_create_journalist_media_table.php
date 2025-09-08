<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        Schema::create('journalist_media', function (Blueprint $table) {
            $table->foreignId('journalist_id')->constrained('journalists')->onDelete('cascade');
            $table->foreignId('media_id')->constrained('media')->onDelete('cascade');
            $table->primary(['journalist_id', 'media_id']);
        });
    }
    public function down(): void {
        Schema::dropIfExists('journalist_media');
    }
};
