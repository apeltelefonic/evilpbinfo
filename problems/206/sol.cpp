#include <cstdio>
#include <vector>
#include <algorithm>
typedef long long ll;struct Pt{ll x,y;};std::vector<Pt>p,tmp;ll best;
ll d2(const Pt&a,const Pt&b){return (a.x-b.x)*(a.x-b.x)+(a.y-b.y)*(a.y-b.y);}
void go(int l,int r){if(r-l<3){for(int i=l;i<=r;i++)for(int j=i+1;j<=r;j++)best=std::min(best,d2(p[i],p[j]));std::sort(p.begin()+l,p.begin()+r+1,[](const Pt&a,const Pt&b){return a.y<b.y;});return;}
int m=(l+r)/2;ll mx=p[m].x;go(l,m);go(m+1,r);std::inplace_merge(p.begin()+l,p.begin()+m+1,p.begin()+r+1,[](const Pt&a,const Pt&b){return a.y<b.y;});
int k=0;for(int i=l;i<=r;i++){ll dx=p[i].x-mx;if(dx*dx<best){for(int j=k-1;j>=0;j--){ll dy=p[i].y-tmp[j].y;if(dy*dy>=best)break;best=std::min(best,d2(p[i],tmp[j]));}tmp[k++]=p[i];}}}
int main(){int n;scanf("%d",&n);p.resize(n);tmp.resize(n);for(auto&q:p)scanf("%lld %lld",&q.x,&q.y);std::sort(p.begin(),p.end(),[](const Pt&a,const Pt&b){return a.x<b.x;});best=d2(p[0],p[1]);go(0,n-1);printf("%lld\n",best);}
