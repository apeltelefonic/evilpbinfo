#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*241);
if(t==1){puts("3 3\n1 2 3\n4 5 6\n7 8 9");return 0;}
int n=t<4?4:t==4?1:t==5?500:500,m=t<4?5:t==4?500:t==5?1:500;printf("%d %d\n",n,m);
for(int i=0;i<n;i++){for(int j=0;j<m;j++)printf("%lld ",t<6?(long long)i*m+j+1:(long long)(r()%2000000001)-1000000000);puts("");}}
