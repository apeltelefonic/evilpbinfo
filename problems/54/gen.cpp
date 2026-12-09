#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937_64 r(t*7919+43); auto R=[&](long long a,long long b){return a+(long long)(r()%(unsigned long long)(b-a+1));};
 if(t==1){ printf("4\n1 4 4 9\n3\n2 4 10\n"); return 0; }
 auto pa=[&](vector<long long>&a){ for(size_t i=0;i<a.size();i++) printf("%lld%c",a[i],i+1==a.size()?'\n':' '); };
 int n= t==2?1: t<=4? R(1,8): t<=6?1000:100000; int m= t==2?1: t<=4? R(1,8): t==6?10: 100000; long long M= t%3==0?5:1000000000; vector<long long>a(n),b(m); for(auto&x:a)x=R(-M,M); for(auto&x:b)x=R(-M,M); if(t==8){for(auto&x:a)x=R(-M,0);for(auto&x:b)x=R(1,M);} sort(a.begin(),a.end()); sort(b.begin(),b.end()); printf("%d\n",n); pa(a); printf("%d\n",m); pa(b);
}
