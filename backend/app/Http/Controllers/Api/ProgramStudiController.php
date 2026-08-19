<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ProgramStudi;

class ProgramStudiController extends Controller
{
    public function index()
    {
        $prodis = ProgramStudi::all();

        return response()->json([
            'success' => true,
            'data' => $prodis,
        ]);
    }
}
