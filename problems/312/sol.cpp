#include <cstdio>
#include <vector>
#include <algorithm>
typedef long long ll;typedef std::pair<ll,ll> Pt;
__int128 cr(Pt o,Pt a,Pt b){return (__int128)(a.first-o.first)*(b.second-o.second)-(__int128)(a.second-o.second)*(b.first-o.first);}
int main(){int n;scanf("%d",&n);std::vector<Pt>p(n);for(auto&q:p)scanf("%lld %lld",&q.first,&q.second);std::sort(p.begin(),p.end());p.erase(std::unique(p.begin(),p.end()),p.end());n=p.size();
if(n<3){printf("%d 0\n",n);return 0;}std::vector<Pt>h(2*n);int k=0;for(int i=0;i<n;i++){while(k>=2&&cr(h[k-2],h[k-1],p[i])<=0)k--;h[k++]=p[i];}for(int i=n-2,t=k+1;i>=0;i--){while(k>=t&&cr(h[k-2],h[k-1],p[i])<=0)k--;h[k++]=p[i];}k--;
__int128 a=0;for(int i=0;i<k;i++){int j=(i+1)%k;a+=(__int128)h[i].first*h[j].second-(__int128)h[j].first*h[i].second;}if(a<0)a=-a;printf("%d %lld\n",k,(ll)a);}
