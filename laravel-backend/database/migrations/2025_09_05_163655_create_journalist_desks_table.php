<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        Schema::create('journalist_desks', function (Blueprint $table) {
            $table->foreignId('journalist_id')->constrained('journalists')->onDelete('cascade');
            $table->foreignId('desk_id')->constrained('desks')->onDelete('cascade');
            $table->primary(['journalist_id', 'desk_id']);
        });
    }
    public function down(): void {
        Schema::dropIfExists('journalist_desks');
    }
};
