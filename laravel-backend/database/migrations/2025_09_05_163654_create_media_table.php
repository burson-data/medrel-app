<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        Schema::create('media', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('type')->nullable();
            $table->string('headquarters')->nullable();
            $table->string('founded')->nullable();
            $table->text('focus')->nullable();
            $table->string('website')->nullable();
            $table->integer('journalists')->nullable();
            $table->string('redaksiEmail')->nullable();
            $table->text('notes')->nullable();
            $table->string('profile_path')->nullable();
            $table->string('logo')->nullable();
            $table->string('phone')->nullable();
            $table->text('social_media')->nullable();
            $table->string('distribution_area')->nullable();
            $table->foreignId('media_group_id')->nullable()->constrained('media_groups')->onDelete('set null');
            $table->timestamps();
        });
    }
    public function down(): void {
        Schema::dropIfExists('media');
    }
};
