#include <cstdio>
#include <vector>
int main(){int n,q;scanf("%d %d",&n,&q);std::vector<long long>s(n+1,0);for(int i=1;i<=n;i++){long long x;scanf("%lld",&x);s[i]=s[i-1]+x;}while(q--){int l,r;scanf("%d %d",&l,&r);printf("%lld\n",s[r]-s[l-1]);}}
