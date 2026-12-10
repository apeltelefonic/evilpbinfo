#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*1039);
if(t==1){puts("3\n0 0 1 0 1 1\n0 0 1 0 2 -1\n0 0 1 1 2 2");return 0;}
int q=t<4?30:100000;long long L=t<4?5:t<6?1000:1000000000;printf("%d\n",q);
for(int i=0;i<q;i++){long long p[6];for(auto&x:p)x=(long long)(r()%(2*L+1))-L;if(i%3==0||t==9){long long k=(long long)(r()%5)-2;p[4]=p[2]+(p[2]-p[0])*k;p[5]=p[3]+(p[3]-p[1])*k;if(p[4]>L||p[4]<-L||p[5]>L||p[5]<-L){p[4]=p[2];p[5]=p[3];}}
 if(t==10&&i%2){p[0]=-L;p[1]=-L+1;p[2]=L;p[3]=L;p[4]=L-1;p[5]=L-1;}printf("%lld %lld %lld %lld %lld %lld\n",p[0],p[1],p[2],p[3],p[4],p[5]);}}
