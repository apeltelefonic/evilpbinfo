#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937_64 r(t*7919+43); auto R=[&](long long a,long long b){return a+(long long)(r()%(unsigned long long)(b-a+1));};
 if(t==1){ printf("6 6\n6 0 -6 6 3 3\n"); return 0; }
 auto pa=[&](vector<long long>&a){ for(size_t i=0;i<a.size();i++) printf("%lld%c",a[i],i+1==a.size()?'\n':' '); };
 int n= t==2?1: t<=4? R(2,10): t<=6?1000:200000; int K= t<=6?3: t==7?1: 10000; vector<long long>a(n); for(auto&x:a)x=R(-K,K); long long S=R(-3,3); if(t==8){for(auto&x:a)x=0;S=0;} if(t==9){for(auto&x:a)x=10000;S=-1000000000;} if(t==10)S=R(-200,200); printf("%d %lld\n",n,S); pa(a);
}
