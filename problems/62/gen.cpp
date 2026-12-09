#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937_64 r(t*7919+43); auto R=[&](long long a,long long b){return a+(long long)(r()%(unsigned long long)(b-a+1));};
 if(t==1){ printf("3 3\n1 2 3\n4 -5 6\n7 8 9\n3\n1 1 3 3\n2 2 2 2\n2 1 3 2\n"); return 0; }
 int n= t==2?1: t<=4?R(1,6): t<=6?50:500, m= t==2?1: t<=4?R(1,6): t<=6?40:500; int q= t<=4?R(1,10): t<=6?1000:100000; printf("%d %d\n",n,m); for(int i=0;i<n;i++) for(int j=0;j<m;j++){ long long x=R(-1000000,1000000); if(t==9)x=1000000; printf("%lld%c",x,j+1==m?'\n':' ');} printf("%d\n",q); for(int i=0;i<q;i++){ int a=R(1,n),c=R(1,n),b=R(1,m),d=R(1,m); if(a>c)swap(a,c); if(b>d)swap(b,d); if(t>=9){a=1;b=1;c=n;d=m;} printf("%d %d %d %d\n",a,b,c,d);}
}
