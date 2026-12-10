#include <cstdio>
#include <map>
std::map<long long,long long>memo;
long long f(long long n){if(n==0)return 1;auto it=memo.find(n);if(it!=memo.end())return it->second;long long v=f(n/2)+f(n/3);memo[n]=v;return v;}
int main(){int q;scanf("%d",&q);while(q--){long long n;scanf("%lld",&n);printf("%lld ",f(n));}puts("");}
