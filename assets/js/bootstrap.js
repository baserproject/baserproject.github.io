if(location.pathname === '/') {
	location.pathname = '/5/';
}

let dir = location.pathname.split('/').slice(0, -1).join('/') + '/';
let isDeep = (location.pathname.split('/').slice(0, -1).length > 3);
$(".local-navi > ul > li").each(function(){
	if(!$(this).find('> a').attr('href')) return;
	if(isDeep) {
		if($(this).find('> a').attr('href') === '/5/') return;
		if(dir.search($(this).find('> a').attr('href')) !== -1) {
			$(this).find('ul').show();
		}
	} else {
		if(dir === $(this).find('> a').attr('href')) {
			$(this).find('ul').show();
		}
	}
});

$(".local-navi a").each(function(){
	if(!$(this).attr('href')) return;
	if(isDeep) {
		if($(this).attr('href') === '/5/') return;
		if($(this).attr('href').split('/').length < 5) return;
		if(location.pathname.search($(this).attr('href')) !== -1) {
			$(this).addClass('current');
		}
	} else {
		if($(this).attr('href') === location.pathname) {
			$(this).addClass('current');
		}
	}
});

// 狭い画面では、メニューをボタンで開け閉めする
$('.menu-toggle').click(function() {
  const isOpen = $('.local-navi').toggleClass('is-open').hasClass('is-open');
  $(this).attr('aria-expanded', isOpen ? 'true' : 'false');
});

$(".local-navi .current")[0].scrollIntoView({
	block: 'start'
});

$('.search input[type="submit"]').click(function() {
  const textField = $('.search-text');
  const qField = $(this).parent().find('input[name="q"]');
  qField.val(qField.data('prefix') + ' ' + textField.val());
});
