#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*269);
if(t==1){puts("3 3\n1 2 3\n4 5 6\n7 8 9");return 0;}
int n=t==2?1:t==3?4:t==4?2:t==5?500:t==6?1:500,m=t==2?1:t==3?2:t==4?5:t==5?1:t==6?500:t==7?300:500;printf("%d %d\n",n,m);
for(int i=0;i<n;i++){for(int j=0;j<m;j++)printf("%lld ",t<5?(long long)i*m+j+1:(long long)(r()%2000000001)-1000000000);puts("");}}
