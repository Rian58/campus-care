<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Support\AppCache;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;

class CategoryController extends Controller
{
    public function index()
    {
        $categories = Cache::remember('admin.categories.list', 120, function () {
            return Category::withCount('complaints')->orderBy('name')->get()->toArray();
        });

        return Inertia::render('Admin/CategoryManagement', [
            'categories' => $categories,
        ]);
    }

    public function store(Request $request)
    {
        $request->merge([
            'name' => trim(strip_tags($request->name ?? '')),
            'code' => strtoupper(trim(strip_tags($request->code ?? ''))),
            'description' => trim(strip_tags($request->description ?? '')),
            'icon' => trim(strip_tags($request->icon ?? '')),
        ]);

        $validated = $request->validate([
            'name' => ['required', 'string', 'min:3', 'max:100', 'regex:/^[\pL0-9\s\'\.\,\-\/\&]+$/u'],
            'code' => ['required', 'string', 'max:10', 'regex:/^[A-Z0-9\-_]+$/', 'unique:categories,code'],
            'description' => 'nullable|string|max:500',
            'icon' => 'required|string|max:50',
            'keywords' => 'nullable',
            'is_active' => 'boolean',
        ], [
            'name.required' => 'Nama kategori wajib diisi.',
            'name.regex' => 'Nama kategori mengandung karakter tidak valid.',
            'code.required' => 'Kode kategori wajib diisi.',
            'code.regex' => 'Kode kategori hanya boleh berisi huruf kapital, angka, strip, atau underscore (contoh: FAC-01).',
            'code.unique' => 'Kode kategori ini sudah digunakan.',
        ]);
        
        // Parse keywords if comma-separated string
        if (isset($validated['keywords']) && is_string($validated['keywords'])) {
            $validated['keywords'] = array_map('trim', 
                explode(',', $validated['keywords']));
        }
        
        Category::create($validated);
        AppCache::forgetCategoryCaches();
        
        return redirect()->back()->with('success', 
            'Kategori berhasil ditambahkan.');
    }

    public function update(Request $request, Category $category)
    {
        $request->merge([
            'name' => trim(strip_tags($request->name ?? '')),
            'code' => strtoupper(trim(strip_tags($request->code ?? ''))),
            'description' => trim(strip_tags($request->description ?? '')),
            'icon' => trim(strip_tags($request->icon ?? '')),
        ]);

        $validated = $request->validate([
            'name' => ['required', 'string', 'min:3', 'max:100', 'regex:/^[\pL0-9\s\'\.\,\-\/\&]+$/u'],
            'code' => ['required', 'string', 'max:10', 'regex:/^[A-Z0-9\-_]+$/', 'unique:categories,code,' . $category->id],
            'description' => 'nullable|string|max:500',
            'icon' => 'required|string|max:50',
            'keywords' => 'nullable',
            'is_active' => 'boolean',
        ], [
            'name.required' => 'Nama kategori wajib diisi.',
            'name.regex' => 'Nama kategori mengandung karakter tidak valid.',
            'code.required' => 'Kode kategori wajib diisi.',
            'code.regex' => 'Kode kategori hanya boleh berisi huruf kapital, angka, strip, atau underscore.',
            'code.unique' => 'Kode kategori ini sudah digunakan.',
            ]);
        
        if (isset($validated['keywords']) && is_string($validated['keywords'])) {
            $validated['keywords'] = array_map('trim', 
                explode(',', $validated['keywords']));
        }
        
        $category->update($validated);
        AppCache::forgetCategoryCaches();
        
        return redirect()->back()->with('success', 
            'Kategori berhasil diperbarui.');
    }

    public function destroy(Category $category)
    {
        if ($category->complaints()->count() > 0) {
            return redirect()->back()->with('error', 
                'Kategori tidak dapat dihapus karena masih memiliki '
                . 'pengaduan terkait.');
        }
        
        $category->delete();
        AppCache::forgetCategoryCaches();
        
        return redirect()->back()->with('success', 
            'Kategori berhasil dihapus.');
    }
}
