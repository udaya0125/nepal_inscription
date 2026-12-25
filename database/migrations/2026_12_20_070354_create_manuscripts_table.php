<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('manuscripts', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->longText('description')->nullable();
            $table->longText('beginning')->nullable();
            $table->longText('ending')->nullable();
            $table->longText('note')->nullable();
            $table->string('status')->default('draft');
            $table->string('image')->nullable();
            $table->string('subject')->nullable();
            $table->string('collection')->nullable();
            $table->string('script')->nullable();
            $table->string('writing_Support')->nullable();
            $table->string('dimensions')->nullable();
            $table->string('scribe')->nullable();
            $table->string('date')->nullable();
            $table->string('place_of_creation')->nullable();
            $table->string('donor')->nullable();
            $table->string('shelf_mark')->nullable();
            $table->string('wchn_id')->nullable();
            $table->longText('colophon')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('manuscripts');
    }
};
