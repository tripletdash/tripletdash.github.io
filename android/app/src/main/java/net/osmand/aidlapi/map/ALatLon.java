package net.osmand.aidlapi.map;

import android.os.Bundle;
import android.os.Parcel;
import android.os.Parcelable;

/** Own minimal reader. The name must match the type OsmAnd places inside its answer. */
public final class ALatLon implements Parcelable {
    public final double latitude;
    public final double longitude;

    ALatLon(Parcel in) {
        Bundle data = in.readBundle(ALatLon.class.getClassLoader());
        latitude = data == null ? Double.NaN : data.getDouble("latitude", Double.NaN);
        longitude = data == null ? Double.NaN : data.getDouble("longitude", Double.NaN);
    }

    @Override
    public int describeContents() {
        return 0;
    }

    @Override
    public void writeToParcel(Parcel out, int flags) {
        Bundle data = new Bundle();
        data.putDouble("latitude", latitude);
        data.putDouble("longitude", longitude);
        out.writeBundle(data);
    }

    public static final Parcelable.Creator<ALatLon> CREATOR = new Parcelable.Creator<ALatLon>() {
        @Override
        public ALatLon createFromParcel(Parcel in) {
            return new ALatLon(in);
        }

        @Override
        public ALatLon[] newArray(int size) {
            return new ALatLon[size];
        }
    };
}
