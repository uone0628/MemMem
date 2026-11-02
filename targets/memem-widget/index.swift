import SwiftUI
import WidgetKit

// 잠금 화면 위젯은 탭하면 앱을 여는 것만 할 수 있다. 앱이 열리면 memem://record로 바로 기록을 시작한다.
// 데이터를 보여 주지 않으므로 타임라인은 고정된 항목 하나뿐이다.
private let recordURL = URL(string: "memem://record")!

struct Entry: TimelineEntry {
  let date: Date
}

struct Provider: TimelineProvider {
  func placeholder(in context: Context) -> Entry { Entry(date: .now) }

  func getSnapshot(in context: Context, completion: @escaping (Entry) -> Void) {
    completion(Entry(date: .now))
  }

  func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> Void) {
    completion(Timeline(entries: [Entry(date: .now)], policy: .never))
  }
}

struct MememWidgetView: View {
  @Environment(\.widgetFamily) private var family

  var body: some View {
    content
      .widgetURL(recordURL)
      .modifier(ClearWidgetBackground())
  }

  @ViewBuilder private var content: some View {
    switch family {
    case .accessoryRectangular:
      HStack(spacing: 8) {
        Image(systemName: "mic.fill").font(.title2)
        VStack(alignment: .leading, spacing: 1) {
          Text("말로 메모하기").font(.headline).widgetAccentable()
          Text("눌러서 바로 기록").font(.caption)
        }
        Spacer(minLength: 0)
      }
    default:
      ZStack {
        AccessoryWidgetBackground()
        VStack(spacing: 1) {
          Image(systemName: "mic.fill").font(.title3).widgetAccentable()
          Text("멤멤").font(.system(size: 10, weight: .medium))
        }
      }
    }
  }
}

// iOS 17부터 위젯 배경을 지정해야 하며, 잠금 화면에서는 시스템 배경을 그대로 쓴다.
private struct ClearWidgetBackground: ViewModifier {
  func body(content: Content) -> some View {
    if #available(iOS 17.0, *) {
      content.containerBackground(for: .widget) { Color.clear }
    } else {
      content
    }
  }
}

struct MememWidget: Widget {
  var body: some WidgetConfiguration {
    StaticConfiguration(kind: "MememRecord", provider: Provider()) { _ in
      MememWidgetView()
    }
    .configurationDisplayName("바로 말하기")
    .description("잠금 화면에서 한 번 누르면 바로 음성 메모를 시작해요.")
    .supportedFamilies([.accessoryCircular, .accessoryRectangular])
  }
}

@main
struct MememWidgetBundle: WidgetBundle {
  var body: some Widget {
    MememWidget()
  }
}
