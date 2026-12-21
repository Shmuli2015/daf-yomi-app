package expo.modules.sharewithtext

import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import androidx.core.content.FileProvider
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File

class ShareWithTextModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("ShareWithText")

    AsyncFunction("shareImageWithTextAsync") { fileUri: String, message: String, dialogTitle: String ->
      val uri = Uri.parse(fileUri)
      val path = uri.path ?: return@AsyncFunction false
      val file = File(path)
      if (!file.exists()) {
        return@AsyncFunction false
      }

      val authority = context.applicationInfo.packageName + ".SharingFileProvider"
      val contentUri = FileProvider.getUriForFile(context, authority, file)

      val sendIntent = Intent(Intent.ACTION_SEND).apply {
        type = "image/png"
        putExtra(Intent.EXTRA_STREAM, contentUri)
        if (message.isNotEmpty()) {
          putExtra(Intent.EXTRA_TEXT, message)
        }
        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
      }

      val chooser = Intent.createChooser(sendIntent, dialogTitle)
      val resolved = context.packageManager.queryIntentActivities(
        chooser,
        PackageManager.MATCH_DEFAULT_ONLY
      )
      resolved.forEach {
        context.grantUriPermission(
          it.activityInfo.packageName,
          contentUri,
          Intent.FLAG_GRANT_READ_URI_PERMISSION
        )
      }

      val activity = appContext.currentActivity
      if (activity != null) {
        activity.startActivity(chooser)
      } else {
        chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(chooser)
      }
      true
    }
  }
}
