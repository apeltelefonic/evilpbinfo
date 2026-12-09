#include <cstdio>
bool first=true;
void inv(){int x;if(scanf("%d",&x)!=1||x==0)return;inv();if(!first)printf(" ");printf("%d",x);first=false;}
int main(){inv();if(!first)printf("\n");}
