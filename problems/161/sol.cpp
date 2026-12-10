#include <cstdio>
#include <vector>
#include <algorithm>
int main(){int n,q;scanf("%d %d",&n,&q);std::vector<long long>a(n);for(auto&x:a)scanf("%lld",&x);std::sort(a.begin(),a.end());
while(q--){long long x,y;scanf("%lld %lld",&x,&y);printf("%d\n",(int)(std::upper_bound(a.begin(),a.end(),y)-std::lower_bound(a.begin(),a.end(),x)));}}
