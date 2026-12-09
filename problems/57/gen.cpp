#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937_64 r(t*7919+43); auto R=[&](long long a,long long b){return a+(long long)(r()%(unsigned long long)(b-a+1));};
 if(t==1){ printf("5\n16 7 1 0 10\n"); return 0; }
 auto pa=[&](vector<long long>&a){ for(size_t i=0;i<a.size();i++) printf("%lld%c",a[i],i+1==a.size()?'\n':' '); };
 int n= t==2?1: t<=4? R(2,10): t<=6?1000:100000; vector<long long>a(n); for(auto&x:a){ if(r()%2){ long long s=R(0,t<=4?10:31622); x=s*s + (t>=8 && r()%2 ? (r()%2?-1:1):0); if(x<0)x=0;} else x=R(0,t<=4?100:1000000000);} if(t==9) for(auto&x:a)x=999950884LL; if(t==10) for(int i=0;i<n;i++)a[i]= i%2? 1000000000: 999950883LL; printf("%d\n",n); pa(a);
}
