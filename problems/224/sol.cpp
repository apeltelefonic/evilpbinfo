#include <cstdio>
#include <vector>
#include <algorithm>
struct I{int s,e;};
int main(){int n;scanf("%d",&n);std::vector<I>v(n);for(auto&x:v){int a,b,c,d;scanf("%d:%d %d:%d",&a,&b,&c,&d);x.s=a*60+b;x.e=c*60+d;}std::sort(v.begin(),v.end(),[](const I&a,const I&b){return a.s<b.s;});
int tot=0,cs=-1,ce=-1;for(auto&x:v){if(x.s>ce){if(ce>cs)tot+=ce-cs;cs=x.s;ce=x.e;}else if(x.e>ce)ce=x.e;}tot+=ce-cs;printf("%d\n",tot);}
