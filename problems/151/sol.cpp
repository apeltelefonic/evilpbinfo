#include <cstdio>
#include <set>
long long f(long long x){long long s=0;while(x){s+=(x%10)*(x%10);x/=10;}return s;}
int main(){int q;scanf("%d",&q);while(q--){long long a;scanf("%lld",&a);std::set<long long>s;while(!s.count(a)){s.insert(a);a=f(a);}printf("%d %lld\n",(int)s.size(),a);}}
