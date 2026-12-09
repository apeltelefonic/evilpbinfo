#include <bits/stdc++.h>
using namespace std;
int main(){int n,k;scanf("%d %d",&n,&k);vector<long long>a(n);long long lo=0,hi=0;for(auto&x:a){scanf("%lld",&x);lo=max(lo,x);hi+=x;}
auto ok=[&](long long L){int c=1;long long s=0;for(auto x:a){if(s+x>L){c++;s=x;}else s+=x;}return c<=k;};
while(lo<hi){long long m=lo+(hi-lo)/2;if(ok(m))hi=m;else lo=m+1;}printf("%lld\n",lo);}
