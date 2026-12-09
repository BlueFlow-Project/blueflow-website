const model = file => './assets/models/' + file;

export const sections = [
  {
    id: 'objects', title: '日常物体与末端执行器', english: 'Objects & Hardware', headingEn: 'Objects & dexterous hardware', layout: 'paired trio',
    assets: [
      {id: 'tea', title: '绿茶', english: 'Green tea', note: '500 mL', model: model('green_tea_v32.glb'), direction: [.15, 1, .1], lean: .16},
      {id: 'coke', title: '可乐', english: 'Coca-Cola', note: '500 mL', model: model('coke_v25.glb?v=95fe35dd'), parts: model('parts/coke_v25-95fe35dd/parts.json'), direction: [0, 1, .1], lean: -.14, poseHoldSeconds: 3},
      {id: 'revo2-hand', title: '灵巧手与腕部相机', english: 'Dexterous hand & wrist camera', note: 'BrainCo Revo2 · 腕部 D405 支架', noteEn: 'BrainCo Revo2 · calibrated wrist camera mount', model: model('right_hand.glb?v=8310fc'), rotationY: -Math.PI / 2, direction: [1.0, .52, .26], exposure: 1.25}
    ]
  },
  {
    id: 'furniture', title: '家具与结构', english: 'Furniture', headingEn: 'Furniture and structures', layout: 'paired',
    assets: [
      {id: 'shelf', title: '货架', english: 'Shelf', note: '实拍校准金属层架 · 冲孔背板', noteEn: 'Photo-matched metal shelving · perforated back', model: model('rack2.glb?v=1a0908'), yUp: true, direction: [.50, -1, .24]},
      {id: 'chair', title: '会议椅', english: 'Meeting chair', note: '灰色网背 · 镀铬弓架', noteEn: 'Grey mesh back · chrome cantilever frame', model: model('chair.glb?v=e6196a66'), direction: [.93, -1.05, .44], polishedFrame: true}
    ]
  },
  {
    id: 'surfaces', title: '建筑空间', english: 'Spaces', headingEn: 'Architectural spaces', layout: 'paired space-pair',
    assets: [
      {id: 'office', title: '办公室', english: 'Office', note: '360° 环视 · 上下拖动', noteEn: '360° view · drag to look up or down', model: model('blue-office.glb?v=b8c5d13f'),
        interior: {eye: [8.431, -14.254, 1.60], facing: [8.303, -16.694], verticalFov: 86, maxHorizontalFov: 108, minZoom: .85, pitch: -10, lookUpDown: true},
        sweepDegrees: 360, exposure: .66, poseHoldSeconds: 3},
      {id: 'hall', title: '大厅', english: 'Lobby', note: '同心地纹 · 东侧弧墙', noteEn: 'Concentric floor pattern · curved east wall', model: model('hall.glb?v=0c2e221d'),
        interior: {eye: [-2.504, .468, 1.60], facing: [5.092, .468], verticalFov: 57, maxHorizontalFov: 80, pitch: -12}, sweepDegrees: 150, poseHoldSeconds: 3},
    ]
  },
  {
    id: 'posters', title: '海报与立牌', english: 'Poster stands', headingEn: 'Posters and stands', layout: 'poster-series',
    assets: [
      {id: 'poster-lobster', title: '天树陪你一起养龙虾', english: 'Raise a Lobster with Tianshu', note: '红色卷轴展架', noteEn: 'Red roll-up stand', model: model('poster-lobster.glb?v=33e23fb2'), direction: [0, -1, 0]},
      {id: 'poster-education', title: '邀您携手开启具身智能教育新纪元', english: 'Join Us in a New Era of Embodied AI Education', titleLines: ['邀您携手开启', '具身智能教育新纪元'], note: '白色窄展架', noteEn: 'Slim white stand'},
      {id: 'poster-innovators', title: '赋能下一代创新者', english: 'Empowering the Next Generation of Innovators', note: '蓝色展架 · 九张活动照片', noteEn: 'Blue stand · nine event photos'},
      {id: 'poster-workshop', title: '具身智能机器狗视觉导航巡检工作坊', english: 'Robot Dog Workshop: Visual Navigation and Inspection', titleLines: ['具身智能机器狗', '视觉导航巡检工作坊'], note: '蓝色工作坊展架', noteEn: 'Blue workshop stand'},
      {id: 'poster-vla', title: '具身智能 VLA 线下实训营', english: 'Embodied VLA Bootcamp', titleLines: ['具身智能 VLA', '线下实训营'], note: '深蓝学院', noteEn: 'Shenlan Academy', sweepDegrees: 120},
      {id: 'poster-manipulation', title: '具身智能线下实训营 · 机械臂操作与抓取', english: 'Embodied AI Bootcamp: Robot Arm Manipulation and Grasping', titleLines: ['具身智能线下实训营', '机械臂操作与抓取'], note: '深蓝学院', noteEn: 'Shenlan Academy', sweepDegrees: 120},
      {id: 'poster-humanoid', title: '人形机器人线下实训营', english: 'Humanoid Robotics Bootcamp', titleLines: ['人形机器人', '线下实训营'], note: '深蓝学院', noteEn: 'Shenlan Academy', sweepDegrees: 120},
      {id: 'poster-activity-schedule', title: '创新基地活动排期', english: 'Innovation Base Activity Schedule', titleLines: ['创新基地', '活动排期'], note: '百度智能云 · 连接走廊', noteEn: 'Baidu AI Cloud · connecting corridor', sweepDegrees: 120}
    ].map(asset => ({
      model: model(asset.id + '.glb'), yUp: true, frontOnly: true, sweepDegrees: 150, direction: [0, -1, .04], ...asset
    }))
  }
];
