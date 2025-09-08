<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        Schema::create('media_desks', function (Blueprint $table) {
            $table->foreignId('media_id')->constrained('media')->onDelete('cascade');
            $table->foreignId('desk_id')->constrained('desks')->onDelete('cascade');
            $table->primary(['media_id', 'desk_id']);
        });
    }
    public function down(): void {
        Schema::dropIfExists('media_desks');
    }
};
