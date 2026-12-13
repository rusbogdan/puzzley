package com.rusbogdan.puzzley;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.util.UUID;

/** Grants a camera app temporary access to one app-owned capture, never the gallery. */
public final class CameraCaptureProvider extends ContentProvider {
    static final String AUTHORITY = "com.rusbogdan.puzzley.camera";

    static File folder(Context context) {
        return new File(context.getCacheDir(), "puzzley-camera");
    }

    static Uri create(Context context) throws IOException {
        File root = folder(context);
        if (!root.mkdirs() && !root.isDirectory()) throw new IOException("Camera cache unavailable");
        File file = new File(root, UUID.randomUUID().toString() + ".jpg");
        if (!file.createNewFile()) throw new IOException("Camera capture already exists");
        return new Uri.Builder().scheme("content").authority(AUTHORITY).appendPath(file.getName()).build();
    }

    static File resolve(Context context, Uri uri) throws FileNotFoundException {
        String name = uri.getLastPathSegment();
        if (!AUTHORITY.equals(uri.getAuthority()) || uri.getPathSegments().size() != 1
                || name == null || !name.matches("[a-f0-9-]{36}\\.jpg"))
            throw new FileNotFoundException("Invalid capture");
        File file = new File(folder(context), name);
        if (!file.isFile()) throw new FileNotFoundException("Capture no longer available");
        return file;
    }

    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri uri) { return "image/jpeg"; }

    @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        File file = resolve(getContext(), uri);
        return ParcelFileDescriptor.open(file, ParcelFileDescriptor.parseMode(mode));
    }

    @Override public Cursor query(Uri uri, String[] projection, String selection, String[] args, String order) {
        String[] columns = projection != null ? projection : new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor cursor = new MatrixCursor(columns, 1);
        try {
            File file = resolve(getContext(), uri);
            MatrixCursor.RowBuilder row = cursor.newRow();
            for (String column : columns) {
                if (OpenableColumns.DISPLAY_NAME.equals(column)) row.add("puzzley-photo.jpg");
                else if (OpenableColumns.SIZE.equals(column)) row.add(file.length());
                else row.add(null);
            }
        } catch (FileNotFoundException ignored) { }
        return cursor;
    }

    @Override public Uri insert(Uri uri, ContentValues values) { throw new UnsupportedOperationException(); }
    @Override public int update(Uri uri, ContentValues values, String selection, String[] args) { throw new UnsupportedOperationException(); }
    @Override public int delete(Uri uri, String selection, String[] args) { throw new UnsupportedOperationException(); }
}
