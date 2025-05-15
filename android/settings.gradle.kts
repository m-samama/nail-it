import com.facebook.react.ReactSettingsExtension
import java.io.File

pluginManagement {
  includeBuild("../node_modules/@react-native/gradle-plugin")
  repositories {
    google()
    mavenCentral()
    gradlePluginPortal()
  }
  plugins {
    id("com.facebook.react.settings") version "0.78.0"
  }
}

plugins {
  id("com.facebook.react.settings")
}

// 👇 THIS FIXES THE BUGGY layout REFERENCE
extensions.configure<ReactSettingsExtension> {
  it.autolinkLibrariesFromCommand(
    listOf("node", "../node_modules/react-native/cli.js", "config"),
    File(rootDir.absolutePath)
  )
}

rootProject.name = "nailit"
include(":app")
includeBuild("../node_modules/@react-native/gradle-plugin")
